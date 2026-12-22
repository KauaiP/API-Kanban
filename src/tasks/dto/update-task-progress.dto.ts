import { IsInt, Min, Max } from "class-validator";

export class UpdateTaskProgressDto{
    @IsInt()
    @Min(0)
    @Max(100)
    progress: number;
    
}