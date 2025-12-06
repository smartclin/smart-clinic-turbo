import { auth } from "@smart-clinic/auth";
import { db } from "@smart-clinic/db";
import { user } from "@smart-clinic/db/schema/auth";
import { clinic, usersToClinic } from "@smart-clinic/db/schema/clinic";
import { eq } from "drizzle-orm";

async function seedAdminUser() {
	const ADMIN_EMAIL = "clinysmar@gmail.com";
	const ADMIN_NAME = "Hazem Ali";
	const ADMIN_PASS = "HealthF24";
	const CLINIC_NAME = "Smart Clinic";

	try {
		// Check if admin exists
		const [existingAdmin] = await db
			.select({ id: user.id, email: user.email })
			.from(user)
			.where(eq(user.email, ADMIN_EMAIL))
			.execute();
		if (existingAdmin) {
			console.log("✅ Admin user already exists:", existingAdmin.email);
			return;
		}

		// Ensure clinic exists
		let clinicId: string;
		const [existingClinic] = await db
			.select({ id: clinic.id })
			.from(clinic)
			.where(eq(clinic.name, CLINIC_NAME));

		if (existingClinic) {
			clinicId = existingClinic.id;
			console.log("🏥 Clinic already exists:", CLINIC_NAME);
		} else {
			const [newClinic] = await db
				.insert(clinic)
				.values({ name: CLINIC_NAME })
				.returning({ id: clinic.id });

			if (!newClinic?.id) throw new Error("Failed to create clinic");
			clinicId = newClinic.id;
			console.log("🏥 Clinic created:", CLINIC_NAME);
		}

		// Create admin user
		const adminUser = await auth.api.createUser({
			body: {
				email: ADMIN_EMAIL,
				password: ADMIN_PASS,
				name: ADMIN_NAME,
				role: "admin",
			},
		});

		console.log("👤 Admin user created successfully:", adminUser.user.email);

		// Link admin to clinic
		await db.insert(usersToClinic).values({
			userId: adminUser.user.id,
			clinicId,
			role: "admin",
		});

		console.log("🔗 Admin linked to clinic successfully!");
	} catch (error) {
		console.error("❌ Error seeding admin user:", error);
	} finally {
		console.log("🌱 Admin seeding completed.");
	}
}

seedAdminUser().catch((err) => {
	console.error("Seeding failed:", err);
	process.exit(1);
});
