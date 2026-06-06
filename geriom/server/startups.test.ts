import { describe, expect, it, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(userId: number = 1): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: userId,
    openId: `user-${userId}`,
    email: `user${userId}@example.com`,
    name: `User ${userId}`,
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };

  return { ctx };
}

describe("startups router", () => {
  it("should create a startup for authenticated user", async () => {
    const { ctx } = createAuthContext(1);
    const caller = appRouter.createCaller(ctx);

    const result = await caller.startups.create({
      name: "TechStartup Inc",
      sector: "Tecnologia",
      stage: "seed",
      description: "A tech startup",
      website: "https://techstartup.com",
    });

    expect(result).toBeDefined();
  });

  it("should list startups for authenticated user", async () => {
    const { ctx } = createAuthContext(1);
    const caller = appRouter.createCaller(ctx);

    // Create a startup first
    await caller.startups.create({
      name: "TestStartup",
      sector: "Tech",
      stage: "seed",
    });

    // List startups
    const startups = await caller.startups.list();
    expect(Array.isArray(startups)).toBe(true);
  });

  it("should not allow user to access other user's startup", async () => {
    const { ctx: ctx1 } = createAuthContext(1);
    const { ctx: ctx2 } = createAuthContext(2);
    const caller1 = appRouter.createCaller(ctx1);
    const caller2 = appRouter.createCaller(ctx2);

    // User 1 creates a startup
    const startup = await caller1.startups.create({
      name: "User1Startup",
      sector: "Tech",
      stage: "seed",
    });

    // Try to access with User 2 - should fail
    try {
      await caller2.startups.getById({ id: startup.insertId as number });
      expect.fail("Should have thrown FORBIDDEN error");
    } catch (error: any) {
      expect(error.code).toBe("FORBIDDEN");
    }
  });

  it("should update startup only if owner", async () => {
    const { ctx: ctx1 } = createAuthContext(1);
    const { ctx: ctx2 } = createAuthContext(2);
    const caller1 = appRouter.createCaller(ctx1);
    const caller2 = appRouter.createCaller(ctx2);

    // User 1 creates a startup
    const startup = await caller1.startups.create({
      name: "Original Name",
      sector: "Tech",
      stage: "seed",
    });

    // Try to update with User 2 - should fail
    try {
      await caller2.startups.update({
        id: startup.insertId as number,
        name: "Updated Name",
      });
      expect.fail("Should have thrown FORBIDDEN error");
    } catch (error: any) {
      expect(error.code).toBe("FORBIDDEN");
    }
  });

  it("should delete startup only if owner", async () => {
    const { ctx: ctx1 } = createAuthContext(1);
    const { ctx: ctx2 } = createAuthContext(2);
    const caller1 = appRouter.createCaller(ctx1);
    const caller2 = appRouter.createCaller(ctx2);

    // User 1 creates a startup
    const startup = await caller1.startups.create({
      name: "ToDelete",
      sector: "Tech",
      stage: "seed",
    });

    // Try to delete with User 2 - should fail
    try {
      await caller2.startups.delete({ id: startup.insertId as number });
      expect.fail("Should have thrown FORBIDDEN error");
    } catch (error: any) {
      expect(error.code).toBe("FORBIDDEN");
    }
  });
});

describe("members router", () => {
  it("should create member for startup owner", async () => {
    const { ctx } = createAuthContext(1);
    const caller = appRouter.createCaller(ctx);

    // Create a startup
    const startup = await caller.startups.create({
      name: "TestStartup",
      sector: "Tech",
      stage: "seed",
    });

    // Add a member
    const member = await caller.members.create({
      startupId: startup.insertId as number,
      name: "John Doe",
      role: "CEO",
      email: "john@example.com",
      isFounder: true,
    });

    expect(member).toBeDefined();
  });

  it("should not allow non-owner to add members", async () => {
    const { ctx: ctx1 } = createAuthContext(1);
    const { ctx: ctx2 } = createAuthContext(2);
    const caller1 = appRouter.createCaller(ctx1);
    const caller2 = appRouter.createCaller(ctx2);

    // User 1 creates a startup
    const startup = await caller1.startups.create({
      name: "TestStartup",
      sector: "Tech",
      stage: "seed",
    });

    // Try to add member with User 2 - should fail
    try {
      await caller2.members.create({
        startupId: startup.insertId as number,
        name: "John Doe",
        role: "CEO",
      });
      expect.fail("Should have thrown FORBIDDEN error");
    } catch (error: any) {
      expect(error.code).toBe("FORBIDDEN");
    }
  });

  it("should list members for startup owner", async () => {
    const { ctx } = createAuthContext(1);
    const caller = appRouter.createCaller(ctx);

    // Create a startup
    const startup = await caller.startups.create({
      name: "TestStartup",
      sector: "Tech",
      stage: "seed",
    });

    // Add a member
    await caller.members.create({
      startupId: startup.insertId as number,
      name: "John Doe",
      role: "CEO",
    });

    // List members
    const members = await caller.members.listByStartup({
      startupId: startup.insertId as number,
    });

    expect(Array.isArray(members)).toBe(true);
    expect(members.length).toBeGreaterThan(0);
  });
});
