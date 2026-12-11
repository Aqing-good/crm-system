import { LeadsModule } from './leads/leads.module.js';
import { AuthModule } from './auth/auth.module.js'; // 注意后缀
import { Lead } from './entities/lead.entity.js';
import { Opportunity } from './entities/opportunity.entity.js';
import { FollowUp } from './entities/follow-up.entity.js';
import { Module } from '@nestjs/common';
import { User } from './entities/user.entity.js';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forFeature([User, Lead, Opportunity, FollowUp]),
    AuthModule, 
    LeadsModule,
        TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        url: config.get('DATABASE_URL'), // ⚠️ 优先使用云端数据库连接串
        host: config.get('DB_HOST'),
        port: config.get<number>('DB_PORT'),
        username: config.get('DB_USERNAME'),
        password: config.get('DB_PASSWORD'),
        database: config.get('DB_NAME'),
        autoLoadEntities: true,
        synchronize: true, 
        ssl: config.get('DATABASE_URL') ? { rejectUnauthorized: false } : false, // ⚠️ 云端数据库需要 SSL
      }),
   
    }),
    TypeOrmModule.forFeature([User, Lead, Opportunity, FollowUp]), // ← 改这里
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}