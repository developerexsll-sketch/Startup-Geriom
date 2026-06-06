import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { TRPCError } from "@trpc/server";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  startups: router({
    list: protectedProcedure
      .input(z.object({
        sector: z.string().optional(),
        stage: z.enum(["ideation", "pre-seed", "seed", "series-a", "series-b", "growth", "mature"]).optional(),
      }).optional())
      .query(async ({ ctx, input }) => {
        let startups = await db.getStartupsByUserId(ctx.user.id);
        
        if (input?.sector) {
          startups = startups.filter(s => s.sector === input.sector);
        }
        
        if (input?.stage) {
          startups = startups.filter(s => s.stage === input.stage);
        }
        
        return startups;
      }),

    getById: protectedProcedure.input(z.object({ id: z.number() })).query(async ({ ctx, input }) => {
      const startup = await db.getStartupById(input.id);
      if (!startup) throw new TRPCError({ code: "NOT_FOUND" });
      
      // Verify ownership
      if (startup.userId !== ctx.user.id) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Você não tem permissão para acessar esta startup" });
      }
      
      return startup;
    }),

    create: protectedProcedure
      .input(z.object({
        name: z.string().min(1, "Nome é obrigatório"),
        sector: z.string().min(1, "Setor é obrigatório"),
        stage: z.enum(["ideation", "pre-seed", "seed", "series-a", "series-b", "growth", "mature"]),
        description: z.string().optional(),
        website: z.string().url("URL inválida").optional().or(z.literal("")),
        foundedAt: z.date().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        return db.createStartup({
          userId: ctx.user.id,
          name: input.name,
          sector: input.sector,
          stage: input.stage,
          description: input.description || null,
          website: input.website || null,
          foundedAt: input.foundedAt,
        });
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().min(1).optional(),
        sector: z.string().min(1).optional(),
        stage: z.enum(["ideation", "pre-seed", "seed", "series-a", "series-b", "growth", "mature"]).optional(),
        description: z.string().optional(),
        website: z.string().url().optional().or(z.literal("")),
        foundedAt: z.date().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const startup = await db.getStartupById(input.id);
        if (!startup) throw new TRPCError({ code: "NOT_FOUND" });
        
        // Verify ownership
        if (startup.userId !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN", message: "Você não tem permissão para editar esta startup" });
        }

        const { id, ...data } = input;
        return db.updateStartup(id, data);
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const startup = await db.getStartupById(input.id);
        if (!startup) throw new TRPCError({ code: "NOT_FOUND" });
        
        // Verify ownership
        if (startup.userId !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN", message: "Você não tem permissão para deletar esta startup" });
        }

        // Delete all members first
        const startupMembers = await db.getMembersByStartupId(input.id);
        for (const member of startupMembers) {
          await db.deleteMember(member.id);
        }

        return db.deleteStartup(input.id);
      }),
  }),

  members: router({
    listByStartup: protectedProcedure
      .input(z.object({ startupId: z.number() }))
      .query(async ({ ctx, input }) => {
        // Verify startup ownership
        const startup = await db.getStartupById(input.startupId);
        if (!startup) throw new TRPCError({ code: "NOT_FOUND" });
        
        if (startup.userId !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN", message: "Você não tem permissão para acessar os membros desta startup" });
        }

        return db.getMembersByStartupId(input.startupId);
      }),

    create: protectedProcedure
      .input(z.object({
        startupId: z.number(),
        name: z.string().min(1, "Nome é obrigatório"),
        role: z.string().min(1, "Função é obrigatória"),
        email: z.string().email("Email inválido").optional().or(z.literal("")),
        isFounder: z.boolean().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        // Verify startup ownership
        const startup = await db.getStartupById(input.startupId);
        if (!startup) throw new TRPCError({ code: "NOT_FOUND" });
        
        if (startup.userId !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN", message: "Você não tem permissão para adicionar membros a esta startup" });
        }

        return db.createMember({
          startupId: input.startupId,
          name: input.name,
          role: input.role,
          email: input.email || null,
          isFounder: input.isFounder ? 1 : 0,
        });
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().min(1).optional(),
        role: z.string().min(1).optional(),
        email: z.string().email().optional().or(z.literal("")),
        isFounder: z.boolean().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const member = await db.getMemberById(input.id);
        if (!member) throw new TRPCError({ code: "NOT_FOUND" });

        // Verify startup ownership through the member's startup
        const startup = await db.getStartupById(member.startupId);
        if (!startup) throw new TRPCError({ code: "NOT_FOUND" });

        if (startup.userId !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN", message: "Você não tem permissão para editar este membro" });
        }

        const { id, isFounder, ...data } = input;
        
        return db.updateMember(id, {
          ...data,
          ...(isFounder !== undefined && { isFounder: isFounder ? 1 : 0 }),
        });
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const member = await db.getMemberById(input.id);
        if (!member) throw new TRPCError({ code: "NOT_FOUND" });

        // Verify startup ownership through the member's startup
        const startup = await db.getStartupById(member.startupId);
        if (!startup) throw new TRPCError({ code: "NOT_FOUND" });

        if (startup.userId !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN", message: "Você não tem permissão para deletar este membro" });
        }

        return db.deleteMember(input.id);
      }),
  }),
});

export type AppRouter = typeof appRouter;
