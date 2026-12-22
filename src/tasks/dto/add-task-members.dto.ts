import { ArrayNotEmpty, ArrayUnique, IsArray, IsMongoId } from "class-validator";

export class AddTaskMembersDto {
  @IsArray()
  @ArrayNotEmpty()
  @ArrayUnique()
  @IsMongoId({ each: true })
  members: string[];
}