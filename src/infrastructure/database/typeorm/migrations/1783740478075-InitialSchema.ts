import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialSchema1783740478075 implements MigrationInterface {
    name = 'InitialSchema1783740478075'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "transactions" ("transaction_id" character varying NOT NULL, "member_id" character varying NOT NULL, "partner_id" character varying NOT NULL, "points_earned" integer NOT NULL, "points_redeemed" integer NOT NULL, "transaction_date" date NOT NULL, "partner_name" character varying NOT NULL, "processed_at" TIMESTAMP, "batch_id" character varying, CONSTRAINT "PK_9162bf9ab4e31961a8f7932974c" PRIMARY KEY ("transaction_id"))`);
        await queryRunner.query(`CREATE TABLE "transactions_flagged" ("id" uuid NOT NULL, "original_transaction_id" character varying NOT NULL, "reason" character varying NOT NULL, "flagged_at" TIMESTAMP NOT NULL, CONSTRAINT "PK_6cfebec920dcc75000bec70feec" PRIMARY KEY ("id"))`);
        // await queryRunner.query(`CREATE TABLE "partners" ("partner_id" character varying NOT NULL, "partner_name" character varying NOT NULL, CONSTRAINT "PK_45bafb3afbd882ff6f8d502d518" PRIMARY KEY ("partner_id"))`);
        // await queryRunner.query(`CREATE TABLE "members" ("member_id" character varying NOT NULL, "member_name" character varying NOT NULL, CONSTRAINT "PK_7613f2f182039ec974f24a53810" PRIMARY KEY ("member_id"))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // await queryRunner.query(`DROP TABLE "members"`);
        // await queryRunner.query(`DROP TABLE "partners"`);
        await queryRunner.query(`DROP TABLE "transactions_flagged"`);
        await queryRunner.query(`DROP TABLE "transactions"`);
    }

}
