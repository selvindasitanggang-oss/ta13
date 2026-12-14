import { IsInt, IsNotEmpty, IsOptional, IsString, Max, Min } from 'class-validator';
import { Type } from 'class-transformer';
export class BookDto {
  @IsString() @IsNotEmpty() title: string;
  @IsString() @IsNotEmpty() author: string;
  @IsOptional() @IsString() publisher?: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1000) @Max(9999) year?: number;
  @Type(() => Number) @IsInt() @Min(0) stock: number;
}
