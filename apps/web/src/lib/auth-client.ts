import type { auth } from "@smart-clinic/auth";
import { allRoles } from "@smart-clinic/auth/roles";
import {
	adminClient,
	customSessionClient,
	inferAdditionalFields,
} from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
	plugins: [
		adminClient({
			roles: {
				admin: allRoles.admin,
				doctor: allRoles.doctor,
				staff: allRoles.staff,
				patient: allRoles.patient,
			},
		}),
		inferAdditionalFields<typeof auth>(),
		customSessionClient<typeof auth>(),
	],
});
