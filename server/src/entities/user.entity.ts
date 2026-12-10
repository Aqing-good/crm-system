import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

// 定义员工角色类型
export type UserRole = 'top_leader' | 'dept_leader' | 'sales';

@Entity('users') // 告诉数据库，这张表叫 users
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true, length: 50 })
  username: string; // 登录账号

  @Column({ length: 100 })
  password: string; // 密码（后续我们会加密）

  @Column({ length: 50 })
  realName: string; // 真实姓名

  @Column({ type: 'varchar', length: 20, default: 'sales' })
  role: UserRole; // 角色：上级领导、部门领导、普通销售

  @Column({ nullable: true })
  managerId: number; // 直属领导的用户ID（用于判断上下级）

  @Column({ default: true })
  isActive: boolean; // 账号是否启用
}