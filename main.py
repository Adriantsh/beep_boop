import numpy as np

MIN_PITCH = 60      # middle C (C4)
MAX_PITCH = 83      # B5
NUM_PITCHES = MAX_PITCH - MIN_PITCH + 1     # 24

#things to do
#make adjacency matrix for pitch graph  (P)
#make adjacency matrix for rhythm graph (R)
#generate random notes

#update function
#----------------
#for each node in R
    #for each possible node in P
        #calculate Dirichlet energy of P if f(r) = p
    #set new p to p that minimizes D(p)
#-----------------

#iterate update function a given number of times
#output note sequence at several steps throughout evolution to midi file

#functions to write

#make P edge matrix
#make R matrix          #to do next!!!!!
#make P dist matrix
#make R dist matrix
#generate random notes
#update function
#update note
#calc Dirichlet energy of canidate note
#run evolution function

def main():

    P_edges = generate_pitch_edge_mat()
    print(P_edges)

def generate_pitch_edge_mat():

    num_nodes = NUM_PITCHES

    P = np.zeros((num_nodes,num_nodes), dtype=int)

    half_step_dist = 2  # tbd
    octave_dist = 2     # octave is 2/1
    fifth_dist = 3      # 5th interval is 3/2
    third_dist = 5      # Major 3th interval is 5/4


    for n in range(num_nodes - 1):
        P[n,n+1] = half_step_dist
        P[n+1,n] = half_step_dist

    for n in range(num_nodes - 12):
        P[n,n+12] = octave_dist
        P[n+12,n] = octave_dist

    for n in range(num_nodes - 7):
        P[n,n+7] = fifth_dist
        P[n+7,n] = fifth_dist
    
    for n in range(num_nodes - 4):
        P[n,n+4] = third_dist
        P[n+4,n] = third_dist

    return P




main()











