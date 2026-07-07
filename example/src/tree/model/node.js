import { Reactive } from '@nicholaswmin/reactive'

export const ROOT_ID = 'root'

export class TreeNodeModel extends Reactive {
  static type = 'tree/Node@1'

  constructor(id, { label = '', children = [] } = {}) {
    super(id, { label, children })
  }

  rename(label) {
    this.label = label
  }

  addChild(label = 'node') {
    const child = new this.constructor(crypto.randomUUID(), { label })
    this.children.push(child)
    return child
  }

  append(child) {
    this.children.push(child)
    return child
  }

  remove(id) {
    this.children = this.children.filter(child => child.id !== id)
  }
}
