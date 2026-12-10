import { FollowUp } from '../entities/follow-up.entity.js';
import { Opportunity } from '../entities/opportunity.entity.js';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LeadsController } from './leads.controller.js';
import { Lead } from '../entities/lead.entity.js';
import { JwtModule } from '@nestjs/jwt';
import { User } from '../entities/user.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Lead, Opportunity,FollowUp,User]),
    JwtModule.register({ secret: 'my-super-secret-key-123' }), // 给门卫提供验证工具
  ],
  controllers: [LeadsController],
})
export class LeadsModule {}