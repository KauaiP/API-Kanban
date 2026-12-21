import { IsString, IsNotEmpty, MaxLength, ArrayUnique, IsArray, IsMongoId, IsInt } from "class-validator";

export class CreateProjectDto {
    
    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    title: string;
    
    @IsString()
    @IsNotEmpty()
    @MaxLength(300)
    description: string;

    @IsArray()
    @ArrayUnique()
    @IsMongoId({each: true})
    tasks: string[];

    @IsArray()
    @ArrayUnique()
    @IsMongoId({each: true})
    members: string[];
    
    @IsInt()
    estimatedTime: number;

}
