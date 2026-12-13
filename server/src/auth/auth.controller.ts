import { Controller, Post, Body, UnauthorizedException,Get } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity.js';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

@Controller('auth')
export class AuthController {
  constructor(
    @InjectRepository(User) private userRepo: Repository<User>,
    private jwtService: JwtService,
  ) {}

  // 注册
  @Post('register')
  async register(@Body() body: any) {
    const hashedPassword = await bcrypt.hash(body.password, 10);
    const user = this.userRepo.create({
      username: body.username,
      password: hashedPassword,
      realName: body.realName,
      role: body.role || 'sales',
    });
    await this.userRepo.save(user);
    return { message: '注册成功', userId: user.id };
  }

  // 登录
  @Post('login')
  async login(@Body() body: any) {
    const user = await this.userRepo.findOne({ where: { username: body.username } });
    if (!user) {
      throw new UnauthorizedException('账号不存在');
    }

    const isMatch = await bcrypt.compare(body.password, user.password);
    if (!isMatch) {
      throw new UnauthorizedException('密码错误');
    }

    const payload = { sub: user.id, username: user.username, role: user.role };
    return {
      message: '登录成功',
      access_token: this.jwtService.sign(payload),
      user: { id: user.id, realName: user.realName, role: user.role },
    };
  }

  // 分配直属领导
  @Post('assign-manager')
  async assignManager(@Body() body: { userId: number, managerId: number }) {
    const user = await this.userRepo.findOne({ where: { id: body.userId } });
    if (!user) throw new Error('用户不存在');
    
    const manager = await this.userRepo.findOne({ where: { id: body.managerId } });
    if (!manager) throw new Error('领导不存在');

    user.managerId = manager.id;
    await this.userRepo.save(user);
    return { message: '分配成功' };
  }
    // 获取所有员工列表
  @Get('users')
  async getAllUsers() {
    // 排除密码字段，只返回基本信息
    const users = await this.userRepo.find({
      select: {
        id: true,
        username: true,
        realName: true,
        role: true,
        managerId: true
      },
      order: { id: 'ASC' }
    });
    return { message: '获取成功', data: users };
  }

  // 创建一个新员工（等同于注册）
  @Post('users')
  async createUser(@Body() body: any) {
    const hashedPassword = await bcrypt.hash(body.password || '123456', 10);
    const user = this.userRepo.create({
      username: body.username,
      password: hashedPassword,
      realName: body.realName,
      role: body.role,
      managerId: body.managerId || null,
    });
    await this.userRepo.save(user);
    return { message: '员工创建成功', data: user };
  }
}