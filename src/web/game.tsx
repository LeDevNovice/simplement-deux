import { useState } from "react";

import { type Contract, listContracts } from "../modules/match/index.ts";
import { Box } from "./box.tsx";
import { Table } from "./table.tsx";

/** The closed box, then the table with the first contract picked. */
export function Game() {
  const [firstContract, setFirstContract] = useState<Contract>();
  return firstContract === undefined ? (
    <Box onOpen={() => setFirstContract(listContracts()[0])} />
  ) : (
    <Table firstContract={firstContract} />
  );
}
