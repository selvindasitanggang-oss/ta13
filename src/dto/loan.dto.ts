import { IsDateString, IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';
import { Type } from 'class-transformer';
export class CreateLoanDto {
  @Type(() => Number) @IsInt() @Min(1) bookId: number;
  @IsDateString() loanDate: string;
  @IsDateString() dueDate: string;
}
export class UpdateLoanDto {
  @IsString() @IsNotEmpty() status: string;
}
