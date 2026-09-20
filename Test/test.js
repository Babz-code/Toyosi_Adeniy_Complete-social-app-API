const app = require("../app");
const request = require("supertest");

describe("Auth", () => {
  const testUser = {
    first_name: "Test",
    last_name: "User",
    username: `testuser_${Date.now()}`, // unique per run, avoids "duplicate email/username" failures on re-run
    email: `test_${Date.now()}@example.com`,
    password: "password123",
  };

  let token;
  let userId;

  it("should sign up a new user", async () => {
    const res = await request(app).post("/auth/signup").send(testUser);
    expect(res.status).toBe(201);
    expect(res.body.data.email).toBe(testUser.email);
    expect(res.body.data.password).toBeUndefined();
    userId = res.body.data._id;
  }, 15000);

  it("should not sign up with an already-used email", async () => {
    const res = await request(app).post("/auth/signup").send(testUser);
    expect(res.status).toBe(400);
  });

  it("should sign in with correct credentials", async () => {
    const res = await request(app)
      .post("/auth/signin")
      .send({ email: testUser.email, password: testUser.password });
    expect(res.status).toBe(200);
    expect(res.body.data.token).toBeDefined();
    token = res.body.data.token;
  });

  it("should reject signin with wrong password", async () => {
    const res = await request(app)
      .post("/auth/signin")
      .send({ email: testUser.email, password: "wrongpassword" });
    expect(res.status).toBe(401);
  });

  
  module.exports = { getToken: () => token, getUserId: () => userId };
});

describe("Posts", () => {
  let token;
  let postId;

  // Sign up + sign in a fresh user just for this block, to keep it independent
  const user = {
    first_name: "Post",
    last_name: "Tester",
    username: `posttester_${Date.now()}`,
    email: `posttester_${Date.now()}@example.com`,
    password: "password123",
  };

  beforeAll(async () => {
    await request(app).post("/auth/signup").send(user);
    const signinRes = await request(app)
      .post("/auth/signin")
      .send({ email: user.email, password: user.password });
    token = signinRes.body.data.token;
  });

  it("should reject post creation without a token", async () => {
    const res = await request(app)
      .post("/posts")
      .send({ title: "No auth", content: "should fail", tags: ["test"] });
    expect(res.status).toBe(401);
  });

  it("should create a post as a draft when authenticated", async () => {
    const res = await request(app)
      .post("/posts")
      .set("Authorization", `Bearer ${token}`)
      .send({ title: "Test Post", content: "Test content", tags: ["testing"] });
    expect(res.status).toBe(201); // adjust if your status code differs
    expect(res.body.post.state).toBe("draft");
    postId = res.body.post._id;
  });

  it("should not show the draft post in the public list", async () => {
    const res = await request(app).get("/posts");
    const found = res.body.Posts.find((p) => p._id === postId);
    expect(found).toBeUndefined();
  });

  it("should let the owner publish the post", async () => {
    const res = await request(app)
      .patch(`/posts/${postId}/publish`)
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.state).toBe("published");
  });

  it("should now show the published post in the public list", async () => {
    const res = await request(app).get("/posts");
    const found = res.body.Posts.find((p) => p._id === postId);
    expect(found).toBeDefined();
  });

  it("should get the single published post with populated author", async () => {
    const res = await request(app).get(`/posts/${postId}`);
    expect(res.status).toBe(200);
    expect(res.body.post.author).toHaveProperty("username");
  });

  it("should let the owner edit the post", async () => {
    const res = await request(app)
      .patch(`/posts/${postId}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ title: "Updated Title" });
    expect(res.status).toBe(200);
    expect(res.body.data.title).toBe("Updated Title");
  });

  it("should let the owner like their own post", async () => {
    const res = await request(app)
      .post(`/posts/${postId}/like`)
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.like_count).toBe(1);
  });

  it("should reject liking the same post twice", async () => {
    const res = await request(app)
      .post(`/posts/${postId}/like`)
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(400);
  });

  it("should let the user unlike the post", async () => {
    const res = await request(app)
      .delete(`/posts/${postId}/like`)
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(200);
  });

  it("should get the user's own posts, including drafts", async () => {
    const res = await request(app)
      .get("/posts/my_post")
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it("should paginate the public posts list", async () => {
    const res = await request(app).get("/posts?page=1&limit=1");
    expect(res.body.Posts.length).toBeLessThanOrEqual(1);
  });

  it("should let the owner delete the post", async () => {
    const res = await request(app)
      .delete(`/posts/${postId}`)
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(200);
  });

  it("should 404 when fetching the deleted post", async () => {
    const res = await request(app).get(`/posts/${postId}`);
    expect(res.status).toBe(404);
  });
});

describe("Follow / Unfollow", () => {
  let tokenA, userAId, userBId;

  const userA = {
    first_name: "Dammy",
    last_name: "Oluwasemilore",
    username: `dammy_${Date.now()}`,
    email: `dammy_${Date.now()}@example.com`,
    password: "password123",
  };
  const userB = {
    first_name: "Soji",
    last_name: "Adebayo",
    username: `soji_${Date.now()}`,
    email: `soji_${Date.now()}@example.com`,
    password: "password123",
  };

  beforeAll(async () => {
    const signupA = await request(app).post("/auth/signup").send(userA);
    userAId = signupA.body.data._id;
    const signupB = await request(app).post("/auth/signup").send(userB);
    userBId = signupB.body.data._id;

    const signinA = await request(app)
      .post("/auth/signin")
      .send({ email: userA.email, password: userA.password });
    tokenA = signinA.body.data.token;
  });

  it("should not allow following yourself", async () => {
    const res = await request(app)
      .post(`/users/${userAId}/follow`)
      .set("Authorization", `Bearer ${tokenA}`);
    expect(res.status).toBe(400);
  });

  it("should allow following another user", async () => {
    const res = await request(app)
      .post(`/users/${userBId}/follow`)
      .set("Authorization", `Bearer ${tokenA}`);
    expect(res.status).toBe(200);
  });

  it("should not allow following the same user twice", async () => {
    const res = await request(app)
      .post(`/users/${userBId}/follow`)
      .set("Authorization", `Bearer ${tokenA}`);
    expect(res.status).toBe(400);
  });

  it("should list who userA is following", async () => {
    const res = await request(app)
      .get("/users/following")
      .set("Authorization", `Bearer ${tokenA}`);
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThan(0);
  });

  it("should allow unfollowing", async () => {
    const res = await request(app)
      .delete(`/users/${userBId}/follow`)
      .set("Authorization", `Bearer ${tokenA}`);
    expect(res.status).toBe(200);
  });
});