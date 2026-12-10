import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

export type RecordType = 'lead' | 'opportunity';

@Entity('follow_ups')
export class FollowUp {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'timestamptz' })
  followTime: Date; // 跟进时间 (必填)

  @Column({ type: 'text' })
  customerFeedback: string; // 客户反馈 (必填)

  @Column({ type: 'text', nullable: true })
  nextPlan: string; // 下一步计划 (选填)

  @Column({ type: 'date', nullable: true })
  nextFollowDate: Date; // 下次跟进日期 (选填)

  @Column({ type: 'varchar', length: 20 })
  recordType: RecordType; // 关联类型：'lead' 或 'opportunity'

  @Column({ nullable: true })
  leadId: number; // 关联的线索ID

  @Column({ nullable: true })
  opportunityId: number; // 关联的商机ID

  @Column()
  creatorId: number; // 记录人ID

  @CreateDateColumn()
  createdAt: Date;
}