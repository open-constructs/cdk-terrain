// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0
import { escapeAttributeName } from "../../generator/models";

test.each(["importFrom", "moveTo", "instanceFqn"])(
  "renames %s so it cannot shadow the resource method",
  (name) => {
    expect(escapeAttributeName(name)).toEqual(`${name}Attribute`);
  },
);
