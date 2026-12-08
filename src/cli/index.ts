#!/usr/bin/env node
import process from "node:process";
import { runCliCommand } from "./commands";

process.exitCode = runCliCommand(process.argv.slice(2));
