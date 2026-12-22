import { Transform } from "class-transformer";
import { ArrayUnique, IsArray, isArray, IsEmail, IsEnum, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, IsUrl, MaxLength } from "class-validator";
import { Communication } from "../enums/communication.enum";

export class CreateUserDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    firstName: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    lastName: string;

    @IsEmail({}, {message: 'email invalido'})
    @IsNotEmpty()
    @Transform(({value}) => value?.trim().toLowerCase())
    email: string;

    @IsString()
    @MaxLength(50)
    @IsNotEmpty()
    password: string;

    @IsOptional()
    @IsUrl()
    photoUrl?: string;

    @IsArray()
    @ArrayUnique()
    @IsOptional()
    @IsEnum(Communication, {each: true})
    communication: Communication[];

    @IsString()
    @IsOptional()
    @MaxLength(15)
    x: string;

    @IsString()
    @IsOptional()
    @MaxLength(30)
    instagram: string;

    @IsString()
    @IsOptional()
    @MaxLength(100)
    linkedin: string;

    @IsOptional()
    @IsInt()
    totalTasksCompleted: number;

    @IsOptional()
    @IsInt()
    totalWorkMinutes: number;

    @IsOptional()
    @IsInt()
    workCount: number;

}


