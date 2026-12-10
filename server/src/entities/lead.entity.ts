import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

export type LeadStatus = '待联系' | '跟进中' | '已转商机' | '无效';

@Entity('leads')
export class Lead {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 200 })
  name: string; // 线索名称 (必填)

  @Column({ length: 200 })
  customerName: string; // 客户名称 (必填)

  @Column({ length: 100 })
  source: string; // 线索来源 (必填)

  @Column({ type: 'date' })
  foundDate: Date; // 线索发现日期 (必填)

  @Column({ type: 'varchar', length: 20, default: '待联系' })
  status: LeadStatus; // 线索状态 (必填)

  @Column({ type: 'text' })
  demandDesc: string; // 初步需求描述 (必填)

  @Column({ length: 500 })
  valueAssessment: string; // 线索价值评估 (必填)

  // --- 以下为选填字段 ---
  @Column({ length: 100, nullable: true })
  customerRegion: string; // 客户所在地区

  @Column({ length: 50, nullable: true })
  contactName: string; // 联系人姓名

  @Column({ type: 'numeric', precision: 14, scale: 2, nullable: true })
  estimatedBudget: number; // 初步预算

  @Column()
  ownerId: number; // 负责人ID

  @Column()
  creatorId: number; // 创建人ID

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}