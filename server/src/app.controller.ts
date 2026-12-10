import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service.js'; // 注意后缀

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return '商机管理系统后端启动成功！';
  }
}