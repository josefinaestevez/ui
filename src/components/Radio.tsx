import { forwardRef } from "react";
import { Choice, type ChoiceProps } from "../utils/choice.js";

export type RadioProps = ChoiceProps;

/**
 * A labelled radio row: a native `<input type="radio">` in a row at least 44px tall, in the accent
 * colour, with an optional hint under the label. Group the options in a `<fieldset>` with a
 * `<legend>` and give them the same `name`; arrow keys move between them natively. Native props and
 * the ref go to the input. For a few short options shown as buttons, `SegmentedControl` fits better.
 */
export const Radio = forwardRef<HTMLInputElement, RadioProps>(function Radio(props, ref) {
  return <Choice {...props} ref={ref} type="radio" />;
});
