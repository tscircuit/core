/** Stable queue; numeric priorities and insertion order stay beside the values. */
export class MinHeap<T extends { f: number }> {
	private entries: T[] = [];
	private priorities = new Float64Array(32);
	private sequences = new Float64Array(32);
	private sequence = 0;
	get length(): number {
		return this.entries.length;
	}
	values(): T[] {
		return this.entries.slice();
	}
	push(value: T): void {
		let index = this.entries.length;
		if (index === this.priorities.length) {
			const priorities = new Float64Array(index * 2);
			priorities.set(this.priorities);
			this.priorities = priorities;
			const sequences = new Float64Array(index * 2);
			sequences.set(this.sequences);
			this.sequences = sequences;
		}
		const priority = value.f,
			sequence = this.sequence++;
		this.entries.push(value);
		while (index > 0) {
			const parent = (index - 1) >> 1;
			const otherPriority = this.priorities[parent];
			if (
				!(
					priority < otherPriority ||
					(priority === otherPriority && sequence < this.sequences[parent])
				)
			)
				break;
			this.entries[index] = this.entries[parent];
			this.priorities[index] = otherPriority;
			this.sequences[index] = this.sequences[parent];
			index = parent;
		}
		this.entries[index] = value;
		this.priorities[index] = priority;
		this.sequences[index] = sequence;
	}
	pop(): T {
		const first = this.entries[0],
			last = this.entries.pop()!,
			lastIndex = this.entries.length;
		if (lastIndex) {
			const priority = this.priorities[lastIndex],
				sequence = this.sequences[lastIndex];
			let index = 0;
			while (index * 2 + 1 < lastIndex) {
				let child = index * 2 + 1;
				if (
					child + 1 < lastIndex &&
					(this.priorities[child + 1] < this.priorities[child] ||
						(this.priorities[child + 1] === this.priorities[child] &&
							this.sequences[child + 1] < this.sequences[child]))
				)
					child++;
				const childPriority = this.priorities[child];
				if (
					!(
						childPriority < priority ||
						(childPriority === priority && this.sequences[child] < sequence)
					)
				)
					break;
				this.entries[index] = this.entries[child];
				this.priorities[index] = childPriority;
				this.sequences[index] = this.sequences[child];
				index = child;
			}
			this.entries[index] = last;
			this.priorities[index] = priority;
			this.sequences[index] = sequence;
		}
		return first;
	}
}
