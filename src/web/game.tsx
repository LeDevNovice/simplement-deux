import { useState } from "react";

import { type Contract, listContracts } from "../modules/match/index.ts";
import { Box } from "./box.tsx";
import { Table } from "./table.tsx";

/** The closed box, then the table with the picked contract; the first one as the box opens. */
export function Game() {
  const [contract, setContract] = useState<Contract>();
  return contract === undefined ? (
    <Box onOpen={() => setContract(listContracts()[0])} />
  ) : (
    <Table contract={contract} onPick={setContract} />
  );
}
