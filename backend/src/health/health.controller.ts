import {
  Controller,
  Get,
  ServiceUnavailableException,
} from '@nestjs/common';
import {
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { HealthService } from './health.service';

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  @ApiOperation({ summary: 'Check application and database health' })
  @ApiResponse({ status: 200, description: 'Application and database are healthy.' })
  @ApiResponse({ status: 503, description: 'Database is unavailable.' })
  async check(): Promise<{ status: 'ok'; database: 'up' }> {
    try {
      return await this.healthService.check();
    } catch {
      throw new ServiceUnavailableException('Database unavailable');
    }
  }
}

