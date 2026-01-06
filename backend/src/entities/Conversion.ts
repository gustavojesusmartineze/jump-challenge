import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from "typeorm";

@Entity()
export class Conversion {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column("decimal")
  amountUsd!: number;

  @Column()
  targetCurrency!: string;

  @Column("decimal")
  rate!: number;

  
  @Column("decimal")
  result!: number;

  @CreateDateColumn()
  createdAt!: Date;
}