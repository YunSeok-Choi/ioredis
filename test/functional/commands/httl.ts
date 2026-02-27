import Redis from "../../../lib/Redis";
import { expect } from "chai";

describe("httl", () => {
  const hashKey = "test_hash_key";
  const field = "test_field";

  it("should handle non-existing field", async () => {
    const redis = new Redis();

    const result = await redis.httl(
      "non_existing_hash_key",
      "FIELDS",
      1,
      "non_existing_field"
    );

    expect(result).to.deep.equal([-2]);
  });

  it("should return -1 for field without expiry", async () => {
    const redis = new Redis();

    await redis.hset(hashKey, field, "value");

    const result = await redis.httl(hashKey, "FIELDS", 1, field);

    expect(result).to.deep.equal([-1]);
  });

  it("should return ttl in seconds for field with expiry", async () => {
    const redis = new Redis();

    await redis.hset(hashKey, field, "value");
    await redis.hexpire(hashKey, 60, "FIELDS", 1, field);

    const result = await redis.httl(hashKey, "FIELDS", 1, field);

    expect(result).to.have.lengthOf(1);
    expect(result[0]).to.be.greaterThan(0);
    expect(result[0]).to.be.at.most(60);
  });

  it("should return ttls for multiple fields", async () => {
    const redis = new Redis();

    await redis.hset(hashKey, field, "value", "field2", "value2");
    await redis.hexpire(hashKey, 60, "FIELDS", 1, field);

    const result = await redis.httl(
      hashKey,
      "FIELDS",
      3,
      field,
      "field2",
      "non_existing_field"
    );

    expect(result).to.have.lengthOf(3);
    expect(result[0]).to.be.greaterThan(0);
    expect(result[0]).to.be.at.most(60);
    expect(result[1]).to.equal(-1);
    expect(result[2]).to.equal(-2);
  });
});
