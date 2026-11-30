import { ApiProperty } from '@nestjs/swagger';
import {
  ArrayMinSize,
  IsArray,
  IsNotEmpty,
  IsNumber,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CompleteGoogleOnboardingDto {
  @ApiProperty({ example: 'Alex', description: 'Prénom affiché sur le profil' })
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(50)
  prenom: string;

  @ApiProperty({ example: [1, 2], description: 'Centres d’intérêt sélectionnés' })
  @IsArray()
  @ArrayMinSize(1)
  @IsNumber({}, { each: true })
  tag_ids: number[];
}
