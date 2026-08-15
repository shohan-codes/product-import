import {
  type ArgumentsHost,
  BadRequestException,
  Catch,
  ConflictException,
  type ExceptionFilter,
  HttpException,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  ServiceUnavailableException,
  type Type,
} from "@nestjs/common"

import { HttpExceptionFilter } from "../filters/http-exception.filter.js"

type KnownPrismaError = Error & { code: string }
type PrismaErrorConstructor<T extends Error = Error> = Type<T>

export type PrismaErrorConstructors = {
  PrismaClientKnownRequestError: PrismaErrorConstructor<KnownPrismaError>
  PrismaClientInitializationError: PrismaErrorConstructor
  PrismaClientUnknownRequestError: PrismaErrorConstructor
  PrismaClientRustPanicError: PrismaErrorConstructor
}

export const PRISMA_ERRORS = Symbol("PRISMA_ERRORS")

@Catch()
@Injectable()
export class PrismaExceptionFilter implements ExceptionFilter {
  constructor(
    @Inject(PRISMA_ERRORS)
    private readonly errors: PrismaErrorConstructors,
    private readonly httpFilter: HttpExceptionFilter,
  ) {}

  catch(exception: unknown, host: ArgumentsHost) {
    this.httpFilter.catch(toHttpException(exception, this.errors), host)
  }
}

function toHttpException(
  exception: unknown,
  errors: PrismaErrorConstructors,
): HttpException {
  if (
    isErrorInstance(exception, errors.PrismaClientInitializationError) ||
    isErrorInstance(exception, errors.PrismaClientUnknownRequestError) ||
    isErrorInstance(exception, errors.PrismaClientRustPanicError)
  ) {
    return new ServiceUnavailableException(
      "Service temporarily unavailable. Please try again later.",
    )
  }

  if (isKnownPrismaError(exception, errors.PrismaClientKnownRequestError)) {
    switch (exception.code) {
      case "P2002":
        return new ConflictException("A record with these values already exists")
      case "P2003":
        return new BadRequestException("Invalid related record id provided")
      case "P2025":
        return new NotFoundException("Requested record was not found")
      default:
        return new InternalServerErrorException("Something went wrong. Please try again later.")
    }
  }

  return exception instanceof HttpException
    ? exception
    : new InternalServerErrorException("Something went wrong. Please try again later.")
}

function isErrorInstance(
  exception: unknown,
  Constructor: PrismaErrorConstructor,
): exception is Error {
  return exception instanceof Constructor
}

function isKnownPrismaError(
  exception: unknown,
  Constructor: PrismaErrorConstructor<KnownPrismaError>,
): exception is KnownPrismaError {
  return exception instanceof Constructor
}
