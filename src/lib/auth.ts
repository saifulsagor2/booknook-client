import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { betterAuth } from "better-auth/minimal";
import type { Auth, BetterAuthOptions } from "better-auth";
import { jwt } from "better-auth/plugins";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { hashPassword, verifyPassword } from "better-auth/crypto";
import { MongoClient } from "mongodb";

export const API_JWT_AUDIENCE = "booknook-api";

function getRequiredEnvironment() {
  const mongoUri = process.env.MONGODB_URI?.trim();
  const mongoDbName = process.env.MONGODB_DB_NAME?.trim();
  const betterAuthUrl = process.env.BETTER_AUTH_URL?.trim();
  const betterAuthSecret = process.env.BETTER_AUTH_SECRET?.trim();
  const clientUrl = process.env.CLIENT_URL?.trim();

  if (!mongoUri || !mongoDbName || !betterAuthUrl || !betterAuthSecret || !clientUrl) {
    throw new Error(
      "Missing required BetterAuth environment variables.",
    );
  }

  return {
    mongoUri,
    mongoDbName,
    betterAuthUrl: new URL(betterAuthUrl).origin,
    betterAuthSecret,
    clientUrl: new URL(clientUrl).origin,
  };
}

export function validatePasswordStrength(password: string) {
  if (password.length < 6) {
    return "Password must be at least 6 characters.";
  }
  if (!/[A-Z]/.test(password)) {
    return "Password must contain at least one uppercase letter.";
  }
  if (!/[a-z]/.test(password)) {
    return "Password must contain at least one lowercase letter.";
  }
  return null;
}

const globalAuth = globalThis as typeof globalThis & {
  __booknookAuthClient?: MongoClient;
  __booknookAuthConnection?: Promise<MongoClient>;
  __booknookAuthDatabase?: ReturnType<MongoClient["db"]>;
  __booknookAuth?: Auth<BetterAuthOptions>;
};

export function connectAuthDatabase() {
  const client = globalAuth.__booknookAuthClient;
  if (!client) {
    throw new Error("BetterAuth MongoDB client is not initialized.");
  }

  if (!globalAuth.__booknookAuthConnection) {
    const connection = client.connect().catch((error: unknown) => {
      if (globalAuth.__booknookAuthConnection === connection) {
        globalAuth.__booknookAuthConnection = undefined;
      }
      throw error;
    });
    globalAuth.__booknookAuthConnection = connection;
  }

  return globalAuth.__booknookAuthConnection;
}

function getAuth() {
  if (globalAuth.__booknookAuth) {
    return globalAuth.__booknookAuth;
  }

  const config = getRequiredEnvironment();
  const client =
    globalAuth.__booknookAuthClient ??
    new MongoClient(config.mongoUri, { maxPoolSize: 10 });
  const database =
    globalAuth.__booknookAuthDatabase ?? client.db(config.mongoDbName);

  globalAuth.__booknookAuthClient = client;
  globalAuth.__booknookAuthDatabase = database;

  const options: BetterAuthOptions = {
    baseURL: config.betterAuthUrl,
    secret: config.betterAuthSecret,
    trustedOrigins: [config.clientUrl],
    emailAndPassword: {
      enabled: true,
      autoSignIn: false,
      minPasswordLength: 6,
      maxPasswordLength: 128,
      password: {
        hash: async (password) => {
          const validationError = validatePasswordStrength(password);
          if (validationError) {
            throw new APIError("BAD_REQUEST", { message: validationError });
          }
          return hashPassword(password);
        },
        verify: verifyPassword,
      },
    },
    hooks: {
      before: createAuthMiddleware(async (ctx) => {
        if (ctx.path === "/sign-up/email" || ctx.path === "/change-password") {
          const password = ctx.body?.password ?? ctx.body?.newPassword;
          const validationError = validatePasswordStrength(password);
          if (validationError) {
            throw new APIError("BAD_REQUEST", { message: validationError });
          }
        }
      }),
    },
    socialProviders:
      process.env.GOOGLE_CLIENT_ID?.trim() &&
      process.env.GOOGLE_CLIENT_SECRET?.trim()
        ? {
            google: {
              clientId: process.env.GOOGLE_CLIENT_ID.trim(),
              clientSecret: process.env.GOOGLE_CLIENT_SECRET.trim(),
            },
          }
        : undefined,
    plugins: [
      jwt({
        jwt: {
          issuer: config.betterAuthUrl,
          audience: API_JWT_AUDIENCE,
          expirationTime: "15m",
          definePayload: ({ user }) => ({
            email: user.email,
            name: user.name,
            image: user.image ?? null,
          }),
        },
      }),
    ],
    database: mongodbAdapter(database, { client }),
  };
  globalAuth.__booknookAuth = betterAuth(options);

  return globalAuth.__booknookAuth;
}

export const auth = getAuth();
