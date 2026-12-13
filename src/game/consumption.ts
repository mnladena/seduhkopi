import { checkRecipe, snapshot, type Draft, type Active } from "./active";
import { Session } from "./play";
import { stockChange, type Stock } from "./inventory";
import { unlocked } from "./unlocks";
export function consume(
  stock: Stock,
  active: Active,
  draft: Draft,
  attempt: string,
  served: number,
) {
  checkRecipe(draft);
  if (!attempt || active.cup || !unlocked(draft.bean, served))
    throw Error("Invalid attempt");
  const cup = snapshot(new Session(draft.recipe));
  return {
    stock: stockChange(stock, draft.bean, -draft.recipe.dose),
    active: { ...active, ...draft, attempt, cup },
  };
}
