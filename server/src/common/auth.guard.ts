import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;
    
    // 检查有没有带 Bearer Token
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('未登录，请先登录获取 token');
    }

    const token = authHeader.split(' ')[1];
    try {
      // 验证 token 并且解析出里面的用户信息（id, username, role）
      const payload = this.jwtService.verify(token, { secret: 'my-super-secret-key-123' });
      request.user = payload; // 把用户信息挂载到请求上，后面要用
      return true;
    } catch (e) {
      throw new UnauthorizedException('登录已过期或 token 无效');
    }
  }
}