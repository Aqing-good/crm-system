import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthController } from './auth.controller.js';
import { User } from '../entities/user.entity.js';
import { JwtModule } from '@nestjs/jwt';

@Module({
  imports: [
    TypeOrmModule.forFeature([User]),
    JwtModule.register({
      secret: 'my-super-secret-key-123', // 正式环境应该放到 .env
      signOptions: { expiresIn: '1d' }, // 通行证有效期 1 天
    }),
  ],
  controllers: [AuthController],
})
export class AuthModule {}