from midiutil import MIDIFile

def write(notes, speed, file):

    degrees  = [n for n in notes]  # MIDI note number
    track    = 0
    channel  = 0
    time     = 0                # In beats
    duration = 0.75/speed       # In beats
    tempo    = 60               # In BPM
    volume   = 100              # 0-127, as per the MIDI standard

    MyMIDI = MIDIFile(1)    # One track, defaults to format 1 (tempo track is created
                            # automatically)
    MyMIDI.addTempo(track, time, tempo)

    for i, pitch in enumerate(degrees):
        MyMIDI.addNote(track, channel, pitch, time + i/speed, duration, volume)

    with open(file, "wb") as output_file:
        MyMIDI.writeFile(output_file)
