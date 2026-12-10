import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

export type OppStage = '初步接触' | '需求确认' | '方案准备' | '方案报价' | '商务谈判' | '合同审批';
export type OppStatus = '正常' | '暂停' | '延期' | '关闭';

@Entity('opportunities')
export class Opportunity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 200 })
  name: string; // 商机名称 (必填)

  @Column({ length: 200 })
  customerName: string; // 客户名称 (必填)

  @Column({ type: 'varchar', length: 20, default: '初步接触' })
  stage: OppStage; // 商机阶段 (必填)

  @Column({ length: 100 })
  projectType: string; // 项目类型 (必填)

  @Column({ type: 'numeric', precision: 14, scale: 2 })
  projectBudget: number; // 项目预算 (必填)

  @Column({ type: 'int', default: 0 })
  probability: number; // 成交概率 (必填，0-100)

  @Column({ default: false })
  probabilityIsManual: boolean; // 是否手动修改过概率

  @Column({ default: false })
  hasCompetitor: boolean; // 是否存在竞争对手 (必填)

  @Column({ type: 'text' })
  mainRisk: string; // 项目主要风险 (必填)

  @Column({ type: 'varchar', length: 20, default: '正常' })
  status: OppStatus; // 商机状态 (必填)

  // --- 以下为选填字段 ---
  @Column({ length: 100, nullable: true })
  customerRegion: string;

  @Column({ length: 50, nullable: true })
  contactName: string;

  @Column({ length: 200, nullable: true })
  projectName: string; // 关联项目名称

  @Column({ type: 'numeric', precision: 14, scale: 2, nullable: true })
  expectedAmount: number; // 预计成交金额

  @Column({ length: 100, nullable: true })
  projectCycle: string; // 项目预计周期

  @Column({ length: 20, nullable: true })
  projectPriority: string; // 项目优先级

  @Column()
  ownerId: number; // 负责人ID

  @Column()
  creatorId: number; // 创建人ID

  @Column({ nullable: true })
  sourceLeadId: number; // 来源线索ID (如果是线索转来的)

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}