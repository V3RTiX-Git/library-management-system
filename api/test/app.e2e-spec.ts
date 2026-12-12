
import { Test, TestingModule } from "@nestjs/testing";
import { INestApplication, ValidationPipe } from "@nestjs/common";
import request from "supertest";
import { App } from "supertest/types";
import { AppModule } from "../src/app.module";

describe("AtriumLib API (e2e)", () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture: TestingModule =
      await Test.createTestingModule({
        imports: [AppModule],
      }).compile();

    app = moduleFixture.createNestApplication();

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it("GET / returns the API greeting", async () => {
    await request(app.getHttpServer())
      .get("/")
      .expect(200)
      .expect("Hello World!");
  });

  it(
    "GET /books returns a paginated catalogue",
    async () => {
      const response = await request(app.getHttpServer())
        .get("/books?limit=5")
        .expect(200);

      expect(response.body).toHaveProperty("data");
      expect(response.body).toHaveProperty("meta");
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.meta.limit).toBe(5);
    },
    15000,
  );

  it("GET /genres returns genre data", async () => {
    const response = await request(app.getHttpServer())
      .get("/genres")
      .expect(200);

    expect(Array.isArray(response.body)).toBe(true);
  });

  it("POST /auth/register rejects invalid input", async () => {
    await request(app.getHttpServer())
      .post("/auth/register")
      .send({
        name: "",
        email: "not-an-email",
        password: "short",
      })
      .expect(400);
  });
});
