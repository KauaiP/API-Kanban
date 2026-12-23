import { ArrayUnique, IsArray, isDate, IsDateString, IsEnum, IsInt, IsMongoId, isNotEmpty, IsNotEmpty, IsOptional, IsString, Max, MaxLength, Min } from "class-validator";
import { Status } from "../enums/statusTask.enum";
import { Priority } from "../enums/priorityTask.enum";

export class CreateTaskDto {

    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    title: string;

    @IsNotEmpty()
    @IsMongoId()
    project?: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(300)
    description: string;

    @IsString()
    @IsOptional()
    @IsEnum(Status)
    status: Status;

    @IsString()
    @IsOptional()
    @IsEnum(Priority)
    priority: Priority;

    @IsInt()
    @IsOptional()
    @Max(100)
    @Min(0)
    progress?: number;

    @IsMongoId()
    creatorUser: string
    
    @IsArray()
    @ArrayUnique()
    @IsMongoId({each: true})
    members: string[];

    @IsDateString()
    @IsNotEmpty()
    startDate: string;

    @IsDateString()
    @IsNotEmpty()
    endDate: string;

}
