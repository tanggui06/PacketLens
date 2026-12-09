import { z } from 'zod';
import { DEVICE_TYPES } from '../types';
import type {
  Fact,
  Field,
  Layer,
  Packet,
  ProtocolDefinition,
  Scene,
  SceneLink,
  SceneNode,
  Step,
  Timeline,
} from '../types';

export const FactSchema: z.ZodType<Fact> = z
  .object({
    labelKey: z.string().min(1),
    value: z.string().optional(),
    valueKey: z.string().optional(),
  })
  .refine((fact) => (fact.value === undefined) !== (fact.valueKey === undefined), {
    message: 'Fact requires exactly one of value or valueKey',
  });

export const SceneNodeSchema: z.ZodType<SceneNode> = z.object({
  id: z.string().min(1),
  labelKey: z.string().min(1),
  deviceType: z.enum(DEVICE_TYPES).optional(),
  address: z.string().optional(),
  labelPosition: z.enum(['above', 'below', 'right']).optional(),
  position: z.object({ x: z.number(), y: z.number() }),
  visibleDuringSteps: z.array(z.number().int().nonnegative()).optional(),
});

export const SceneLinkSchema: z.ZodType<SceneLink> = z.object({
  id: z.string().min(1),
  fromNodeId: z.string().min(1),
  toNodeId: z.string().min(1),
  kind: z.enum(['wired', 'wireless', 'logical']),
});

export const SceneSchema: z.ZodType<Scene> = z.object({
  nodes: z.array(SceneNodeSchema),
  links: z.array(SceneLinkSchema),
});

export const NoteSchema = z.object({
  atMs: z.number().nonnegative(),
  textKey: z.string().min(1),
  nodeId: z.string().optional(),
});

export const StepSchema: z.ZodType<Step> = z.object({
  id: z.string().min(1),
  index: z.number().int().nonnegative(),
  titleKey: z.string().min(1),
  subtitleKey: z.string().optional(),
  descriptionKey: z.string().min(1),
  startMs: z.number().nonnegative(),
  endMs: z.number().nonnegative(),
  notes: z.array(NoteSchema).optional(),
});

export const FieldSchema: z.ZodType<Field> = z.lazy(() =>
  z.object({
    id: z.string().min(1),
    nameKey: z.string().min(1),
    descriptionKey: z.string().min(1),
    bitOffset: z.number().int().nonnegative(),
    bitLength: z.number().int().positive(),
    raw: z.union([z.number(), z.string()]),
    display: z.string(),
    example: z.boolean().optional(),
    specRef: z.string().min(1),
    children: z.array(FieldSchema).optional(),
  }),
);

export const LayerSchema: z.ZodType<Layer> = z.object({
  id: z.string().min(1),
  protocol: z.string().min(1),
  startByte: z.number().int().nonnegative(),
  endByte: z.number().int().positive(),
  opaque: z.boolean().optional(),
  fields: z.array(FieldSchema),
});

export const PacketSchema: z.ZodType<Packet> = z.object({
  id: z.string().min(1),
  stepId: z.string().min(1),
  srcNodeId: z.string().min(1),
  dstNodeId: z.string().min(1),
  routeNodeIds: z.array(z.string().min(1)).min(2).optional(),
  sendMs: z.number().nonnegative(),
  arriveMs: z.number().nonnegative(),
  protocolLabel: z.string().min(1),
  infoKey: z.string().min(1),
  bytes: z.array(z.number().int().min(0).max(255)),
  layers: z.array(LayerSchema).min(1),
  delivery: z.enum(['delivered', 'lost']).optional(),
  retransmissionOf: z.string().min(1).optional(),
  role: z.enum(['control', 'request', 'response']).optional(),
});

export const TimelineSchema: z.ZodType<Timeline> = z.object({
  durationMs: z.number().positive(),
  steps: z.array(StepSchema).min(1),
  packets: z.array(PacketSchema),
});

export const ProtocolDefinitionSchema: z.ZodType<ProtocolDefinition> = z.object({
  id: z.string().min(1),
  group: z.enum(['application', 'transport', 'security']),
  nameKey: z.string().min(1),
  summaryKey: z.string().min(1),
  osiLayer: z.union([z.literal(3), z.literal(4), z.literal(6), z.literal(7)]),
  facts: z.array(FactSchema),
  scene: SceneSchema,
  decoderId: z.string().min(1),
  timeline: TimelineSchema,
});
