import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../../users/entities/user.entity';

export interface JwtPayload {
  sub: number;
  email: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly configService: ConfigService,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET', 'CHANGE_ME_TO_A_RANDOM_SECRET_MIN_32_CHARS'),
    });
  }

  async validate(payload: JwtPayload): Promise<User> {
    console.log('JWT VALIDÉ :', {
      sub: payload.sub,
      email: payload.email,
    });

    const user = await this.userRepository.findOne({
      where: { id_utilisateur: payload.sub },
      relations: ['tags'],
    });

    if (!user) {
      console.log('UTILISATEUR INTROUVABLE');
      throw new UnauthorizedException('Utilisateur introuvable');
    }

    console.log('UTILISATEUR AUTHENTIFIÉ :', user.id_utilisateur);

    return user;
  }
}
