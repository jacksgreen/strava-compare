import { NextAuthOptions } from "next-auth";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import prisma from "@/lib/prisma";

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  providers: [
    {
      id: "strava",
      name: "Strava",
      type: "oauth",
      authorization: {
        url: "https://www.strava.com/oauth/authorize",
        params: {
          scope: "read,activity:read_all",
          response_type: "code",
          approval_prompt: "auto",
        },
      },
      token: {
        url: "https://www.strava.com/oauth/token",
        async request(context) {
          const response = await fetch("https://www.strava.com/oauth/token", {
            method: "POST",
            headers: {
              "Content-Type": "application/x-www-form-urlencoded",
            },
            body: new URLSearchParams({
              client_id: process.env.STRAVA_CLIENT_ID!,
              client_secret: process.env.STRAVA_CLIENT_SECRET!,
              code: context.params.code!,
              grant_type: "authorization_code",
            }),
          });

          const tokens = await response.json();

          if (!response.ok) {
            console.error("Token exchange failed:", tokens);
            throw new Error(`Token exchange failed: ${JSON.stringify(tokens)}`);
          }

          // Remove the 'athlete' field as it's not part of the standard OAuth token response
          // and will cause issues with the Prisma adapter
          const { athlete, ...cleanTokens } = tokens;

          return { tokens: cleanTokens };
        },
      },
      userinfo: "https://www.strava.com/api/v3/athlete",
      profile(profile) {
        // Generate a unique email if Strava doesn't provide one
        const email = profile.email || `${profile.id}@strava.local`;
        return {
          id: profile.id.toString(),
          name: `${profile.firstname} ${profile.lastname}`,
          email: email,
          image: profile.profile || profile.profile_medium || null,
          stravaId: profile.id,
        };
      },
      clientId: process.env.STRAVA_CLIENT_ID!,
      clientSecret: process.env.STRAVA_CLIENT_SECRET!,
    },
  ],
  callbacks: {
    async jwt({ token, account, profile, user }) {
      // Initial sign in
      if (account && profile) {
        token.accessToken = account.access_token;
        token.refreshToken = account.refresh_token;
        token.expiresAt = account.expires_at;
        token.stravaId = (profile as any).id;
      }

      // Return previous token if the access token has not expired yet
      if (token.expiresAt && Date.now() < (token.expiresAt as number) * 1000) {
        return token;
      }

      // Access token has expired, try to refresh it
      return refreshAccessToken(token);
    },
    async session({ session, token }) {
      // Send properties to the client
      session.accessToken = token.accessToken as string;
      session.error = token.error as string | undefined;
      session.stravaId = token.stravaId as number;

      return session;
    },
    async signIn({ user, account, profile }) {
      // The PrismaAdapter handles user creation automatically
      // We'll update the Strava-specific fields after the user is created
      if (account?.provider === "strava" && profile && user?.email) {
        try {
          // Small delay to ensure the adapter has finished creating the user
          await new Promise(resolve => setTimeout(resolve, 100));

          // Update user with Strava profile data using email as the key
          await prisma.user.update({
            where: { email: user.email },
            data: {
              stravaId: (profile as any).id,
              stravaProfile: profile as any,
            },
          });
        } catch (error) {
          console.error("Error updating user with Strava data:", error);
          // Don't fail the sign-in if this update fails
        }
      }
      return true;
    },
  },
  pages: {
    signIn: "/",
    error: "/auth/error",
  },
  session: {
    strategy: "jwt",
  },
  debug: process.env.NODE_ENV === "development",
};

async function refreshAccessToken(token: any) {
  try {
    const response = await fetch("https://www.strava.com/oauth/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        client_id: process.env.STRAVA_CLIENT_ID!,
        client_secret: process.env.STRAVA_CLIENT_SECRET!,
        grant_type: "refresh_token",
        refresh_token: token.refreshToken,
      }),
    });

    const refreshedTokens = await response.json();

    if (!response.ok) {
      throw refreshedTokens;
    }

    return {
      ...token,
      accessToken: refreshedTokens.access_token,
      expiresAt: refreshedTokens.expires_at,
      refreshToken: refreshedTokens.refresh_token ?? token.refreshToken,
    };
  } catch (error) {
    console.error("Error refreshing access token", error);
    return {
      ...token,
      error: "RefreshAccessTokenError",
    };
  }
}
