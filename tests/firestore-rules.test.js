/**
 * Firestore Security Rules — Emulator Tests
 *
 * Prerequisites:
 *   npm install --save-dev @firebase/rules-unit-testing firebase-admin
 *   Firebase Emulator Suite installed
 *
 * Run:
 *   firebase emulators:exec "npx jest tests/firestore-rules.test.js" --only firestore
 */

const {
    initializeTestEnvironment,
    assertFails,
    assertSucceeds,
} = require("@firebase/rules-unit-testing");
const { readFileSync } = require("fs");
const { resolve } = require("path");

const PROJECT_ID = "emozon-acd64";

let testEnv;

beforeAll(async () => {
    testEnv = await initializeTestEnvironment({
        projectId: PROJECT_ID,
        firestore: {
            rules: readFileSync(resolve(__dirname, "../firestore.rules"), "utf8"),
        },
    });
});

afterAll(async () => {
    await testEnv.cleanup();
});

afterEach(async () => {
    await testEnv.clearFirestore();
});

// ─── Helper: seed a user document with a specific role ───────────────
async function seedUser(uid, role = "user") {
    await testEnv.withSecurityRulesDisabled(async (context) => {
        const db = context.firestore();
        await db.doc(`users/${uid}`).set({
            email: `${uid}@test.com`,
            firstName: "Test",
            lastName: "User",
            role: role,
            createdAt: new Date(),
            updatedAt: new Date(),
        });
    });
}

// ─── Helper: seed an order document ──────────────────────────────────
async function seedOrder(orderId, ownerUid) {
    await testEnv.withSecurityRulesDisabled(async (context) => {
        const db = context.firestore();
        await db.doc(`orders/${orderId}`).set({
            user_id: ownerUid,
            items: [],
            total_amount: 100,
            status: "pending",
            created_at: new Date(),
            updated_at: new Date(),
        });
    });
}

// ─── Helper: seed a product document ─────────────────────────────────
async function seedProduct(productId) {
    await testEnv.withSecurityRulesDisabled(async (context) => {
        const db = context.firestore();
        await db.doc(`products/${productId}`).set({
            name: "Sample Product",
            price: 49.99,
            category: "test",
            stock: 10,
            createdAt: new Date(),
            updatedAt: new Date(),
        });
    });
}

// ═══════════════════════════════════════════════════════════════════════
// TEST 1: Unauthenticated user CANNOT read user profiles
// ═══════════════════════════════════════════════════════════════════════
test("1. Unauthenticated user cannot read user profiles", async () => {
    await seedUser("user1");

    const unauthed = testEnv.unauthenticatedContext();
    const db = unauthed.firestore();

    await assertFails(db.doc("users/user1").get());
});

// ═══════════════════════════════════════════════════════════════════════
// TEST 2: Authenticated user CAN read own profile
// ═══════════════════════════════════════════════════════════════════════
test("2. Authenticated user can read own profile", async () => {
    await seedUser("user1");

    const authed = testEnv.authenticatedContext("user1");
    const db = authed.firestore();

    await assertSucceeds(db.doc("users/user1").get());
});

// ═══════════════════════════════════════════════════════════════════════
// TEST 3: Authenticated user CANNOT read another user's profile
// ═══════════════════════════════════════════════════════════════════════
test("3. User cannot read another user's profile", async () => {
    await seedUser("user1");
    await seedUser("user2");

    const authed = testEnv.authenticatedContext("user2");
    const db = authed.firestore();

    await assertFails(db.doc("users/user1").get());
});

// ═══════════════════════════════════════════════════════════════════════
// TEST 4: Admin CAN read any user's profile
// ═══════════════════════════════════════════════════════════════════════
test("4. Admin can read any user's profile", async () => {
    await seedUser("admin1", "admin");
    await seedUser("user1");

    const admin = testEnv.authenticatedContext("admin1");
    const db = admin.firestore();

    await assertSucceeds(db.doc("users/user1").get());
});

// ═══════════════════════════════════════════════════════════════════════
// TEST 5: Anyone CAN read products (public read)
// ═══════════════════════════════════════════════════════════════════════
test("5. Anyone can read products", async () => {
    await seedProduct("prod1");

    const unauthed = testEnv.unauthenticatedContext();
    const db = unauthed.firestore();

    await assertSucceeds(db.doc("products/prod1").get());
});

// ═══════════════════════════════════════════════════════════════════════
// TEST 6: Non-admin/non-seller CANNOT create a product
// ═══════════════════════════════════════════════════════════════════════
test("6. Regular user cannot create a product", async () => {
    await seedUser("user1", "user");

    const authed = testEnv.authenticatedContext("user1");
    const db = authed.firestore();

    await assertFails(
        db.collection("products").add({
            name: "Hack Product",
            price: 1,
            category: "test",
            stock: 99,
            createdAt: new Date(),
            updatedAt: new Date(),
        })
    );
});

// ═══════════════════════════════════════════════════════════════════════
// TEST 7: Owner CAN create an order with user_id == own uid
// ═══════════════════════════════════════════════════════════════════════
test("7. Owner can create an order with matching user_id", async () => {
    await seedUser("user1");

    const authed = testEnv.authenticatedContext("user1");
    const db = authed.firestore();

    await assertSucceeds(
        db.collection("orders").add({
            user_id: "user1",
            items: [{ product_id: "p1", quantity: 1 }],
            total_amount: 49.99,
            status: "pending",
            created_at: new Date(),
            updated_at: new Date(),
        })
    );
});

// ═══════════════════════════════════════════════════════════════════════
// TEST 8: User CANNOT create an order for another user
// ═══════════════════════════════════════════════════════════════════════
test("8. User cannot create an order for another uid", async () => {
    await seedUser("user1");

    const authed = testEnv.authenticatedContext("user1");
    const db = authed.firestore();

    await assertFails(
        db.collection("orders").add({
            user_id: "someone-else",
            items: [{ product_id: "p1", quantity: 1 }],
            total_amount: 49.99,
            status: "pending",
            created_at: new Date(),
            updated_at: new Date(),
        })
    );
});

// ═══════════════════════════════════════════════════════════════════════
// TEST 9: Owner CANNOT read another user's order
// ═══════════════════════════════════════════════════════════════════════
test("9. User cannot read another user's order", async () => {
    await seedUser("user1");
    await seedUser("user2");
    await seedOrder("order1", "user1");

    const authed = testEnv.authenticatedContext("user2");
    const db = authed.firestore();

    await assertFails(db.doc("orders/order1").get());
});

// ═══════════════════════════════════════════════════════════════════════
// TEST 10: Admin CAN create a product
// ═══════════════════════════════════════════════════════════════════════
test("10. Admin can create a product", async () => {
    await seedUser("admin1", "admin");

    const admin = testEnv.authenticatedContext("admin1");
    const db = admin.firestore();

    await assertSucceeds(
        db.collection("products").add({
            name: "Admin Product",
            price: 100,
            category: "test",
            stock: 50,
            createdAt: new Date(),
            updatedAt: new Date(),
        })
    );
});
