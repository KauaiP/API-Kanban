import { IsEnum } from "class-validator";
import { Status } from "../enums/statusTask.enum";

export class UpdateTaskStatusDto {
    @IsEnum(Status)
    status: Status;
}