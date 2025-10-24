import {
  registerDecorator,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidationArguments,
} from 'class-validator';
import { File } from 'src/common/interfaces/multer-file.interface';

@ValidatorConstraint({ name: 'isFile' })
export class IsFileConstraint implements ValidatorConstraintInterface {
  validate(value: File, args: ValidationArguments) {
    if (!value) return true;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif'];
    return allowedTypes.includes(value.mimetype);
  }

  defaultMessage(args: ValidationArguments) {
    return 'File type is not allowed';
  }
}

export function IsFile(validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsFileConstraint,
    });
  };
}
