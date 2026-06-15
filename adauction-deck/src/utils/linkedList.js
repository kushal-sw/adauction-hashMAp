class Node {
  constructor(data) {
    this.data = data;
    this.next = null;
    this.prev = null;
  }
}

export default class DoublyLinkedList {
  constructor() {
    this.head = null;
    this.tail = null;
    this.length = 0;
  }

  append(data) {
    const newNode = new Node(data);
    if (!this.head) {
      this.head = newNode;
      this.tail = newNode;
    } else {
      this.tail.next = newNode;
      newNode.prev = this.tail;
      this.tail = newNode;
    }
    this.length++;
    return this;
  }

  prepend(data) {
    const newNode = new Node(data);
    if (!this.head) {
      this.head = newNode;
      this.tail = newNode;
    } else {
      newNode.next = this.head;
      this.head.prev = newNode;
      this.head = newNode;
    }
    this.length++;
    return this;
  }

  delete(name) {
    if (!this.head) return false;

    let current = this.head;
    while (current) {
      if (current.data.name === name) {
        // Only one node
        if (this.head === this.tail) {
          this.head = null;
          this.tail = null;
        } 
        // Deleting head
        else if (current === this.head) {
          this.head = this.head.next;
          this.head.prev = null;
        } 
        // Deleting tail
        else if (current === this.tail) {
          this.tail = this.tail.prev;
          this.tail.next = null;
        } 
        // Deleting from middle
        else {
          current.prev.next = current.next;
          current.next.prev = current.prev;
        }
        this.length--;
        return true;
      }
      current = current.next;
    }
    return false;
  }

  findByName(name) {
    let current = this.head;
    let index = 0;
    while (current) {
      if (current.data.name === name) return { node: current, index };
      current = current.next;
      index++;
    }
    return null;
  }

  toArray() {
    const arr = [];
    let current = this.head;
    while (current) {
      arr.push(current.data);
      current = current.next;
    }
    return arr;
  }
}
