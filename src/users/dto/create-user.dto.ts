import { Transform } from "class-transformer";
import { ArrayUnique, IsArray, isArray, IsEmail, IsEnum, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, MaxLength } from "class-validator";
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

    @IsArray()
    @ArrayUnique()
    @IsEnum(Communication, {each: true})
    communication: Communication[];

    @IsString()
    @MaxLength(15)
    x: string;

    @IsString()
    @MaxLength(30)
    instagram: string;

    @IsString()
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


