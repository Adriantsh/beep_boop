import numpy as np
import matplotlib.pyplot as plt
from scipy.sparse.csgraph import floyd_warshall
import matplotlib.animation as animation
from midiutil import MIDIFile

MIN_PITCH = 48      # C3
MAX_PITCH = 72      # C5
NUM_PITCHES = MAX_PITCH - MIN_PITCH + 1
NUM_NOTES = 64
PI = np.pi

def main():

    kernel_table = compute_kernel_dists(NUM_PITCHES)

    def kernel_d2(p1,p2):
        interval = int(abs(p2 - p1))
        return kernel_table[interval]

    steps = 40
    Notes = np.zeros((steps, NUM_NOTES))
    Notes[0] = generate_random_notes()

    for i in range(steps-1):
        Notes[i+1] = update(Notes[i], kernel_d2)

    fileName = "beepBoopMidi.mid"
    speed = 4
    write(Notes[-1].astype(int), speed, fileName)

    run_animation(Notes)

def run_animation(Notes):

    fig, ax = plt.subplots()   
    ts = np.arange(NUM_NOTES)
    line = ax.plot(ts, Notes[0], lw=2)[0]

    ax.set_ylim(MIN_PITCH - 1, MAX_PITCH + 1)

    def update(frame):
        ys = Notes[frame]
        line.set_ydata(Notes[frame])
        return line

    anim = animation.FuncAnimation(fig, update, frames=Notes.shape[0], interval=200)
    plt.show()

def generate_random_notes():

    rng = np.random.default_rng()
    notes = rng.integers(MIN_PITCH, MAX_PITCH, size=NUM_NOTES)
    return notes

def update(notes, dist_func_squared):

    new_notes = notes.copy()

    for t in range(NUM_NOTES):

        best = MIN_PITCH
        cost = np.inf

        for x in range(MIN_PITCH, MAX_PITCH + 1):
            x_cost = cost_func(x, t, new_notes, dist_func_squared)
            if cost > x_cost:
                cost = x_cost
                best = x
        
        new_notes[t] = best

    return new_notes

def cost_func(x, index, notes, dist_func_squared):

    variance_cost = 0
    for p in notes:
        variance_cost += dist_func_squared(x,p)
    variance_cost /= NUM_NOTES

    neighbors = get_neighbors(index)

    consonance_cost = 0
    for i in neighbors:
        consonance_cost += dist_func_squared(x, notes[i])
    consonance_cost /= len(neighbors)

    alpha = 1

    total_cost = consonance_cost - alpha * variance_cost

    return total_cost

def get_neighbors(index):

    offsets = np.array([1,4])
    nbrs = np.concat((offsets, -offsets)) + index
    #return nbrs[(nbrs >= 0) & (nbrs < NUM_NOTES)]
    return nbrs % NUM_NOTES

def kernel_norm(x,y):

    depth = 100
    s = 0.025

    norm = 0
    for n in range(1,depth + 1):
        for m in range(1, depth + 1):
            norm += np.exp( -(n*x-m*y)**2 / (4*s*s) ) / (n*m)
    
    return norm

def kernel_dist_squared(x,y):

    dist2 = PI*PI/3 - 2 * kernel_norm(x, y)

    return dist2

def compute_kernel_dists(num_notes):

    intervals = np.arange(num_notes)
    freqs = 2**(intervals / 12)

    dists_squared = np.array([kernel_dist_squared(f,1) for f in freqs])

    return dists_squared

def write(notes, speed, fileName):

    degrees  = [n for n in notes]  # MIDI note number
    track    = 0
    channel  = 0
    time     = 0                # In beats
    duration = 0.75/speed       # In beats
    tempo    = 60               # In BPM
    volume   = 100              # 0-127, as per the MIDI standard

    MyMIDI = MIDIFile(1)
    MyMIDI.addTempo(track, time, tempo)

    for i, pitch in enumerate(degrees):
        MyMIDI.addNote(track, channel, pitch, time + i/speed, duration, volume)

    with open(fileName, "wb") as output_file:
        MyMIDI.writeFile(output_file)

main()












