import { ArrayUnique, IsArray, IsEnum, IsMongoId, IsNotEmpty, IsOptional, IsString, MaxLength } from "class-validator";
import { ActionType } from "../enums/action-type.enum";

export class CreateActionDto {

    @IsEnum(ActionType)
    type: ActionType;

    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    description: string;

    @IsMongoId()
    performedBy: string;

    @IsArray()
    @ArrayUnique()
    @IsMongoId({each: true})
    affectedUsers: string[];
    
    @IsMongoId()
    @IsOptional()
    project: string;

    @IsMongoId()
    @IsOptional()
    task: string;
}


