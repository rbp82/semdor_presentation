import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): string {
    return 'Dr. Rafael Braz - Backend API v1.0.0 - Especialista em Anestesiologia e Clínica de Dor';
  }
}
