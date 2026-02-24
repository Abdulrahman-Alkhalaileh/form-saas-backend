import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { compare } from 'bcrypt';
import { User } from '../users/entities/user.entity';

type CompareFn = (plain: string, hash: string) => Promise<boolean>;
type SignFn = (payload: object) => string;

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepo: Repository<User>,
    private jwtService: JwtService,
  ) {}

  async validateUser(email: string, password: string): Promise<User | null> {
    const user = await this.userRepo.findOne({ where: { email } });
    if (!user) return null;
    const matches = await (compare as CompareFn)(password, user.password);
    return matches ? user : null;
  }

  login(user: User): { access_token: string } {
    const payload = { email: user.email, sub: user.id };
    const sign = (this.jwtService as { sign: SignFn }).sign;
    return { access_token: sign(payload) };
  }
}
