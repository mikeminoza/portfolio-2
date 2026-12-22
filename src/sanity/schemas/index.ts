import type { SchemaTypeDefinition } from "sanity";
import { education } from "./education";
import { homepage } from "./homepage";
import { profile } from "./profile";
import { project } from "./project";
import { role } from "./role";
import { services } from "./services";
import { skillGroup } from "./skill-group";

export const schemaTypes: SchemaTypeDefinition[] = [
  homepage,
  profile,
  services,
  role,
  project,
  skillGroup,
  education,
];
