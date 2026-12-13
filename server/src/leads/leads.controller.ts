import { Controller, Post, Body, UseGuards, Req, Get, Param, Patch } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Lead } from '../entities/lead.entity.js';
import { Opportunity } from '../entities/opportunity.entity.js';
import { FollowUp } from '../entities/follow-up.entity.js';
import { User } from '../entities/user.entity.js';
import { AuthGuard } from '../common/auth.guard.js';

@Controller('leads')
@UseGuards(AuthGuard)
export class LeadsController {
  constructor(
    @InjectRepository(Lead) private leadRepo: Repository<Lead>,
    @InjectRepository(Opportunity) private oppRepo: Repository<Opportunity>,
    @InjectRepository(FollowUp) private followUpRepo: Repository<FollowUp>,
    @InjectRepository(User) private userRepo: Repository<User>,
  ) {}

  private async getAllowedOwnerIds(user: any): Promise<number[]> {
    if (user.role === 'sales') {
      return [user.sub];
    }

    if (user.role === 'dept_leader') {
      const subordinates = await this.userRepo.find({
        where: { managerId: user.sub },
      });
      const subIds = subordinates.map(u => u.id);
      return [user.sub, ...subIds];
    }

    if (user.role === 'top_leader') {
      // 注意这里改成了对象格式 { id: true, managerId: true }
      const allUsers = await this.userRepo.find({ 
        select: { id: true, managerId: true } 
      });
      const allowedIds = [user.sub];
      
      let currentLevel = [user.sub];
      while (currentLevel.length > 0) {
        const nextLevel: number[] = [];
        for (const mgrId of currentLevel) {
          const directSubs = allUsers.filter(u => u.managerId === mgrId);
          for (const sub of directSubs) {
            if (!allowedIds.includes(sub.id)) {
              allowedIds.push(sub.id);
              nextLevel.push(sub.id);
            }
          }
        }
        currentLevel = nextLevel;
      }
      return allowedIds;
    }

    return [user.sub];
  }

  @Post()
  async create(@Body() body: any, @Req() req: any) {
    const currentUserId = req.user.sub;
    const lead = this.leadRepo.create({
      ...body,
      ownerId: body.ownerId || currentUserId,
      creatorId: currentUserId,
    });
    await this.leadRepo.save(lead);
    return { message: '线索创建成功', data: lead };
  }

  @Get()
  async findAll(@Req() req: any) {
    const allowedIds = await this.getAllowedOwnerIds(req.user);
    const list = await this.leadRepo.find({
      where: { ownerId: In(allowedIds) },
      order: { createdAt: 'DESC' }
    });
    return { message: '获取成功', data: list };
  }

  @Post(':id/convert')
  async convertToOpportunity(@Param('id') id: string, @Req() req: any) {
    const currentUserId = req.user.sub;
    const lead = await this.leadRepo.findOne({ where: { id: parseInt(id) } });

    if (!lead) throw new Error('线索不存在');
    if (lead.status === '已转商机') throw new Error('该线索已经转化过商机');

    const opp = this.oppRepo.create({
      name: lead.name + ' - 商机',
      customerName: lead.customerName,
      customerRegion: lead.customerRegion,
      contactName: lead.contactName,
      sourceLeadId: lead.id,
      ownerId: lead.ownerId,
      creatorId: currentUserId,
      projectType: '待定',
      projectBudget: lead.estimatedBudget || 0,
      probability: 0,
      hasCompetitor: false,
      mainRisk: '待评估',
    });
    await this.oppRepo.save(opp);

    await this.followUpRepo.update(
      { recordType: 'lead', leadId: lead.id },
      { recordType: 'opportunity', opportunityId: opp.id, leadId: null as any }
    );

    lead.status = '已转商机';
    await this.leadRepo.save(lead);

    return { message: '转化成功' };
  }
   // 新建商机（直接创建）
  @Post('/opportunities')
  async createOpp(@Body() body: any, @Req() req: any) {
    const currentUserId = req.user.sub;
    
    // 默认填入必填项
    const opp = this.oppRepo.create({
      ...body,
      projectBudget: body.projectBudget || 0,
      probability: body.probability || 0,
      hasCompetitor: body.hasCompetitor ?? false,
      mainRisk: body.mainRisk || '待评估',
      ownerId: body.ownerId || currentUserId,
      creatorId: currentUserId,
    });
    
    await this.oppRepo.save(opp);
    return { message: '商机创建成功', data: opp };
  }
  
  @Get('/opportunities/list')
  async findAllOpps(@Req() req: any) {
    const allowedIds = await this.getAllowedOwnerIds(req.user);
    const list = await this.oppRepo.find({
      where: { ownerId: In(allowedIds) },
      order: { createdAt: 'DESC' }
    });
    return { message: '获取成功', data: list };
  }

  @Patch('/opportunities/:id')
  async updateOpp(@Param('id') id: string, @Body() body: any) {
    const opp = await this.oppRepo.findOne({ where: { id: parseInt(id) } });
    if (!opp) throw new Error('商机不存在');

    if (body.probability !== undefined && body.probability !== opp.probability) {
      body.probabilityIsManual = true;
    }

    Object.assign(opp, body);
    await this.oppRepo.save(opp);
    return { message: '商机更新成功', data: opp };
  }

  @Post('/follow-ups')
  async createFollowUp(@Body() body: any, @Req() req: any) {
    const currentUserId = req.user.sub;
    const followUp = this.followUpRepo.create({
      ...body,
      creatorId: currentUserId,
    });
    await this.followUpRepo.save(followUp);
    return { message: '跟进记录添加成功', data: followUp };
  }

  @Get('/follow-ups/:type/:id')
  async getFollowUps(@Param('type') type: 'lead' | 'opportunity', @Param('id') id: string) {
    const whereCondition = type === 'lead'
      ? { recordType: 'lead', leadId: parseInt(id) }
      : { recordType: 'opportunity', opportunityId: parseInt(id) };

    const list = await this.followUpRepo.find({
      where: whereCondition as any,
      order: { followTime: 'DESC' }
    });
    return { message: '获取成功', data: list };
  }

  @Get('/statistics/summary')
  async getStatistics(@Req() req: any) {
    const allowedIds = await this.getAllowedOwnerIds(req.user);

    const leadCount = await this.leadRepo.count({
      where: { ownerId: In(allowedIds) }
    });

    const oppCount = await this.oppRepo.count({
      where: { ownerId: In(allowedIds) }
    });

    const oppByStage = await this.oppRepo.createQueryBuilder('opp')
      .select('opp.stage', 'stage')
      .addSelect('COUNT(opp.id)', 'count')
      .where('opp.ownerId IN (:...allowedIds)', { allowedIds })
      .groupBy('opp.stage')
      .getRawMany();

    return {
      message: '获取成功',
      data: { leadCount, oppCount, oppByStage },
    };
  }
   
}