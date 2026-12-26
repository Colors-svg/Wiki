import { defineCollection, z } from 'astro:content';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

export const collections = {
  docs: defineCollection({
    loader: docsLoader(),
    schema: docsSchema({
      extend: z.object({
        capa: z
          .enum(['Aprender', 'Operar', 'Normativa', 'Ecosistema', 'Archivo Fuente', 'Legal'])
          .optional(),
        tipo: z.string().optional(),
        unidad: z.string().optional(),
        audiencia: z.array(z.string()).optional(),
        estado: z.enum(['vigente', 'historico', 'referencia']).optional(),
        fuente_url: z.string().optional(),
        pagefind_weight: z.number().optional(),
      }),
    }),
  }),
};
